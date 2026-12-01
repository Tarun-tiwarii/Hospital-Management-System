package com.example.HMS.Repositorys;

import com.example.HMS.Models.Bills;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BillRepository extends JpaRepository<Bills,Integer> {


}
