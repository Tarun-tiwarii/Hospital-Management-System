package com.example.HMS.Repositorys;

import com.example.HMS.Models.Appoinments;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AppoinmentRepository extends JpaRepository<Appoinments,Integer> {
}
