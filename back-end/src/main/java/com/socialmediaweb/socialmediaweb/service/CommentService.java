package com.socialmediaweb.socialmediaweb.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.socialmediaweb.socialmediaweb.entities.Comment;
import com.socialmediaweb.socialmediaweb.entities.Post;
import com.socialmediaweb.socialmediaweb.repository.CommentRepository;

@Service
public class CommentService {
    @Autowired
    private CommentRepository repository;

    public Comment saveComment(Comment comment) {
        return repository.save(comment);
    }

    public List<Comment> getCommentsByPost(Post post) {
        return repository.findByPost(post);
    }

    public String deleteComment(Integer comment_id) {
        repository.deleteById(comment_id);
        return "Comment deleted successfully";
    }
}