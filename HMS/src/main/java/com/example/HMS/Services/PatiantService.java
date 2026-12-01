package com.example.HMS.Services;

import com.example.HMS.Models.Patiants;
import com.example.HMS.Repositorys.PatiantRepository;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PatiantService {


    @Autowired
    PatiantRepository patiantRepository;

    public List<Patiants> getAllPatiants() {
        try {
            return patiantRepository.findAll();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }


    public Patiants FetchPatiantById(int id) {

        try {
            return patiantRepository.findById(id).orElse(null);

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Patiants AddPatiant(Patiants patiant) {
        try {
            return patiantRepository.save(patiant);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }

    }
    public Patiants UpdatePatiant(int id, Patiants patiants) {
        try{
            Optional<Patiants> ExistPatiant = patiantRepository.findById(id);
            if(patiantRepository.existsById(id)) {
                Patiants p = ExistPatiant.get();
                p.setName(patiants.getName());
                p.setAge(patiants.getAge());
                p.setGender(patiants.getGender());
                return patiantRepository.save(p);

            }else{
                return null;
            }
        }catch (Exception e){
            e.printStackTrace();
            return null;
        }
    }

    public String DeletePatiant(int id) {

        try {
            patiantRepository.deleteById(id);
            return "Patiants with id " + id + " has been deleted";
        }catch (Exception e){
            e.printStackTrace();
            return "Patiants with id " + id + " is not  deleted";
        }

    }





}
