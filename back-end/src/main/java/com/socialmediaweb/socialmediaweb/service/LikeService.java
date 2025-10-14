package com.socialmediaweb.socialmediaweb.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.socialmediaweb.socialmediaweb.entities.Like;
import com.socialmediaweb.socialmediaweb.entities.Post;
import com.socialmediaweb.socialmediaweb.entities.Users;
import com.socialmediaweb.socialmediaweb.repository.LikeRepository;

@Service
public class LikeService {
    @Autowired
    private LikeRepository repository;

    public Like saveLike(Like like) {
        return repository.save(like);
    }

    public List<Like> getLikesByPost(Post post) {
        return repository.findByPost(post);
    }

    public String deleteLike(Users user, Post post) {
        repository.deleteByUserAndPost(user, post);
        return "Like deleted successfully";
    }
}