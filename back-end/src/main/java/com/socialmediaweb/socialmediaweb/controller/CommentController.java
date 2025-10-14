package com.socialmediaweb.socialmediaweb.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.socialmediaweb.socialmediaweb.entities.Comment;
import com.socialmediaweb.socialmediaweb.entities.Post;
import com.socialmediaweb.socialmediaweb.service.CommentService;

@RestController
@CrossOrigin(origins = "http://localhost:3000", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.DELETE, RequestMethod.PUT}, allowedHeaders = "Content-Type")
public class CommentController {
    @Autowired
    private CommentService service;

    @PostMapping("/comment")
    public Comment createComment(@RequestBody Comment comment) {
        return service.saveComment(comment);
    }

    @GetMapping("/comments/{postId}")
    public List<Comment> getCommentsByPost(@PathVariable Integer postId) {
        Post post = new Post();
        post.setPost_id(postId);
        return service.getCommentsByPost(post);
    }

    @DeleteMapping("/comment/{commentId}")
    public String deleteComment(@PathVariable Integer commentId) {
        return service.deleteComment(commentId);
    }
}