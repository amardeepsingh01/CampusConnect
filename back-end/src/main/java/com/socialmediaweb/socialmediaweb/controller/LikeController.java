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

import com.socialmediaweb.socialmediaweb.entities.Like;
import com.socialmediaweb.socialmediaweb.entities.Post;
import com.socialmediaweb.socialmediaweb.entities.Users;
import com.socialmediaweb.socialmediaweb.service.LikeService;

@RestController
@CrossOrigin(origins = "http://localhost:3000", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.DELETE, RequestMethod.PUT}, allowedHeaders = "Content-Type")
public class LikeController {
    @Autowired
    private LikeService service;

    @PostMapping("/like")
    public Like createLike(@RequestBody Like like) {
        return service.saveLike(like);
    }

    @GetMapping("/likes/{postId}")
    public List<Like> getLikesByPost(@PathVariable Integer postId) {
        Post post = new Post();
        post.setPost_id(postId);
        return service.getLikesByPost(post);
    }

    @DeleteMapping("/like/{userId}/{postId}")
    public String deleteLike(@PathVariable Integer userId, @PathVariable Integer postId) {
        Users user = new Users();
        user.setUser_id(userId);
        Post post = new Post();
        post.setPost_id(postId);
        return service.deleteLike(user, post);
    }
}