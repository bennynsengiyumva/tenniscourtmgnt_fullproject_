package com.tenniscourtmanagement.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.model.User;
import lombok.RequiredArgsConstructor; // <-- add this import
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class LetterService {

    private static final Logger log = LoggerFactory.getLogger(LetterService.class);

    @Value("${letter.pending-dir}")
    private String pendingDir;

    /** Generate initial unsigned letter (file on disk) */
    public String generateLetter(CoachApplication application) {
        try {
            Files.createDirectories(Paths.get(pendingDir));

            String fileName = pendingDir + File.separator +
                "CoachApplicationLetter_" + application.getId() + ".pdf";
            log.info("Generating letter at: {}", fileName);

            Document document = new Document();
            PdfWriter.getInstance(document, new FileOutputStream(fileName));
            document.open();

            Font titleFont = new Font(Font.FontFamily.TIMES_ROMAN, 18, Font.BOLD);
            Font bodyFont  = new Font(Font.FontFamily.TIMES_ROMAN, 12);

            Paragraph title = new Paragraph("Coach Application Approval Letter", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            String playerName = application.getPlayer() != null
                ? application.getPlayer().getFullName() : "Applicant";

            document.add(new Paragraph("Dear " + playerName + ",", bodyFont));
            document.add(new Paragraph("\nWe are pleased to inform you that your application to become a coach has been approved.", bodyFont));
            document.add(new Paragraph("\nCertification: " + application.getCertification(), bodyFont));
            document.add(new Paragraph("Experience: " + application.getExperience(), bodyFont));
            document.add(new Paragraph("Application Date: " + application.getCreatedAt().format(DateTimeFormatter.ofPattern("dd MMM yyyy")), bodyFont));
            document.add(new Paragraph("Approval Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy")), bodyFont));

            document.add(new Paragraph("\n\nSincerely,", bodyFont));
            document.add(new Paragraph("Tennis Court Management Team", bodyFont));

            document.close();

            application.setLetterUrl(fileName);
            application.setLetterBase64(null);
            return fileName;
        } catch (Exception e) {
            log.error("Error generating letter", e);
            throw new RuntimeException("Failed to generate letter", e);
        }
    }

    /** Embed signature: HR keeps file on disk; OPERATIONS saves to Base64 & deletes file */
    public void embedSignature(CoachApplication application, User signer, String role) {
        try {
            String inputFile = application.getLetterUrl();
            if (inputFile == null || inputFile.isBlank()) {
                throw new RuntimeException("Letter file not found");
            }

            PdfReader reader = new PdfReader(inputFile);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfStamper stamper = new PdfStamper(reader, baos);
            PdfContentByte canvas = stamper.getOverContent(reader.getNumberOfPages());

            Font signatureFont = new Font(Font.FontFamily.HELVETICA, 10, Font.ITALIC);
            String text = role + " signed by: " + signer.getFullName() +
                " on " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm"));
            Phrase signaturePhrase = new Phrase(text, signatureFont);

            float y = 100 + ("HR".equalsIgnoreCase(role) ? 20 : 0);
            ColumnText.showTextAligned(canvas, Element.ALIGN_LEFT, signaturePhrase, 100, y, 0);

            stamper.close();
            reader.close();

            // Write updated PDF back to same file
            Files.write(Paths.get(inputFile), baos.toByteArray());

            // If Operations signed: move to Base64 then delete file
            if ("OPERATIONS".equalsIgnoreCase(role)) {
                String base64 = Base64.getEncoder().encodeToString(baos.toByteArray());
                application.setLetterBase64(base64);
                Files.deleteIfExists(Paths.get(inputFile));
                application.setLetterUrl(null);
            }
        } catch (Exception e) {
            log.error("Failed to embed signature for role {}", role, e);
            throw new RuntimeException("Error embedding signature", e);
        }
    }

    // -----------------------
    // NEW: Download/resolve API
    // -----------------------

    /** Return the PDF bytes regardless of where it lives (file vs Base64). */
    public byte[] getLetterPdfBytes(CoachApplication application) {
        try {
            // If it's already in DB as Base64 (after Operations signed)
            String b64 = application.getLetterBase64();
            if (b64 != null && !b64.isBlank()) {
                return Base64.getDecoder().decode(b64);
            }
            // Otherwise it should still be on disk (unsigned or HR-signed)
            String url = application.getLetterUrl();
            if (url != null && !url.isBlank() && Files.exists(Paths.get(url))) {
                return Files.readAllBytes(Paths.get(url));
            }
            throw new FileNotFoundException("No letter available (neither file nor Base64).");
        } catch (Exception e) {
            log.error("Failed to load letter PDF bytes for application {}", application.getId(), e);
            throw new RuntimeException("Failed to load letter PDF", e);
        }
    }

    /**
     * Write the letter PDF to a specific path on the server and return that path.
     * Useful for admin tools or scheduled exports.
     */
    public String downloadLetterPdfTo(CoachApplication application, String outputPath) {
        try {
            byte[] pdf = getLetterPdfBytes(application);
            Files.createDirectories(Paths.get(outputPath).getParent());
            Files.write(Paths.get(outputPath), pdf);
            log.info("Letter PDF written to: {}", outputPath);
            return outputPath;
        } catch (Exception e) {
            log.error("Failed to write letter PDF to {}", outputPath, e);
            throw new RuntimeException("Failed to write letter PDF", e);
        }
    }
}
