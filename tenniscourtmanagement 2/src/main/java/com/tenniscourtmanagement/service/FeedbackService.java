package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.response.FeedbackResponse;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.dto.response.CoachRatingResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.FeedbackRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeedbackService {
    
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    
    public Page<FeedbackResponse> getAllFeedback(Pageable pageable) {
        return feedbackRepository.findAll(pageable)
                .map(feedback -> modelMapper.map(feedback, FeedbackResponse.class));
    }
    
    public Page<FeedbackResponse> searchFeedback(String query, Pageable pageable) {
        return feedbackRepository.searchFeedback(query, pageable)
                .map(feedback -> modelMapper.map(feedback, FeedbackResponse.class));
    }
    
    public FeedbackResponse getFeedbackById(Long id) {
        Feedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new CustomException("Feedback not found"));
        return modelMapper.map(feedback, FeedbackResponse.class);
    }
    
    public Page<FeedbackResponse> getUserFeedback(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));
        
        return feedbackRepository.findByUser(user, pageable)
                .map(feedback -> modelMapper.map(feedback, FeedbackResponse.class));
    }
    
    public Page<FeedbackResponse> getCoachFeedback(Long coachId, Pageable pageable) {
        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new CustomException("Coach not found"));
        
        return feedbackRepository.findByCoach(coach, pageable)
                .map(feedback -> modelMapper.map(feedback, FeedbackResponse.class));
    }
    
    public Double getCoachAverageRating(Long coachId) {
        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new CustomException("Coach not found"));
        
        return feedbackRepository.calculateAverageRatingForCoach(coach);
    }
    
    @Transactional
    public FeedbackResponse createFeedback(Feedback feedback) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        
        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new CustomException("User not found"));
        
        feedback.setUser(user);
        
        if (feedback.getCoach() != null) {
            User coach = userRepository.findById(feedback.getCoach().getId())
                    .orElseThrow(() -> new CustomException("Coach not found"));
            feedback.setCoach(coach);
        }
        
        if (feedback.getBooking() != null) {
            // Additional booking validation can be added here
        }
        
        Feedback savedFeedback = feedbackRepository.save(feedback);
        return modelMapper.map(savedFeedback, FeedbackResponse.class);
    }
    
    @Transactional
    public FeedbackResponse updateFeedback(Long id, Feedback feedbackDetails) {
        Feedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new CustomException("Feedback not found"));
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        
        if (!feedback.getUser().getId().equals(userPrincipal.getId())) {
            throw new CustomException("You can only update your own feedback");
        }
        
        if (feedbackDetails.getTitle() != null) {
            feedback.setTitle(feedbackDetails.getTitle());
        }
        if (feedbackDetails.getContent() != null) {
            feedback.setContent(feedbackDetails.getContent());
        }
        if (feedbackDetails.getRating() != 0) {
            feedback.setRating(feedbackDetails.getRating());
        }
        
        Feedback updatedFeedback = feedbackRepository.save(feedback);
        return modelMapper.map(updatedFeedback, FeedbackResponse.class);
    }
    
    @Transactional
    public String deleteFeedback(Long id) {
        Feedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new CustomException("Feedback not found"));
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        
        if (!feedback.getUser().getId().equals(userPrincipal.getId())) {
            throw new CustomException("You can only delete your own feedback");
        }
        
        feedbackRepository.delete(feedback);
        return "Feedback deleted successfully";
    }
    
    public List<CoachRatingResponse> getTopRatedCoaches(int limit) {
        return feedbackRepository.findTopRatedCoaches(Pageable.ofSize(limit))
                .getContent()
                .stream()
                .map(projection -> {
                    UserResponse userResponse = modelMapper.map(projection.getCoach(), UserResponse.class);
                    return new CoachRatingResponse(userResponse, projection.getAverageRating());
                })
                .collect(Collectors.toList());
    }
}