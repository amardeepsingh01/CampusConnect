package com.socialmediaweb.socialmediaweb.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.socialmediaweb.socialmediaweb.entities.Like;
import com.socialmediaweb.socialmediaweb.entities.Post;
import com.socialmediaweb.socialmediaweb.entities.Users;

@Repository
public interface LikeRepository extends JpaRepository<Like, Integer> {
    List<Like> findByPost(Post post);
    void deleteByUserAndPost(Users user, Post post);
}
