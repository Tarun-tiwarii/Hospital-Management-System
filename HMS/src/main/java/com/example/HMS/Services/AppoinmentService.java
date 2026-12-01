package com.example.HMS.Services;

import com.example.HMS.Models.Appoinments;
import com.example.HMS.Models.Doctors;
import com.example.HMS.Models.Patiants;
import com.example.HMS.Repositorys.AppoinmentRepository;
import com.example.HMS.Repositorys.DoctorRepository;
import com.example.HMS.Repositorys.PatiantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AppoinmentService {

    @Autowired
    PatiantRepository patiantRepository;

    @Autowired
    DoctorRepository doctorRepository;

    @Autowired
    AppoinmentRepository appoinmentRepository;

    public List<Appoinments> GetAllAppoinments() {
        try {
            return appoinmentRepository.findAll();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Appoinments GetAppoinmentById(int id) {
        try {
            return appoinmentRepository.findById(id).orElse(null);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Appoinments AddAppoinment(Appoinments appoinments) {
        try {
            attachReferences(appoinments, appoinments);
            return appoinmentRepository.save(appoinments);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Appoinments UpdateAppoinment(int id, Appoinments appoinments) {
        try {
            Optional<Appoinments> ExistingAppoinments = appoinmentRepository.findById(id);
            if (ExistingAppoinments.isPresent()) {
                Appoinments ap = ExistingAppoinments.get();
                attachReferences(ap, appoinments);
                ap.setDate(appoinments.getDate());
                return appoinmentRepository.save(ap);
            } else {
                return null;
            }
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    private void attachReferences(Appoinments target, Appoinments source) {
        Patiants patiant = source.getPatiant() != null
                ? patiantRepository.findById(source.getPatiant().getId()).orElse(null)
                : null;
        Doctors doctor = source.getDoctor() != null
                ? doctorRepository.findById(source.getDoctor().getId()).orElse(null)
                : null;
        target.setPatiant(patiant);
        target.setDoctor(doctor);
    }

    public String DeleteAppoinment(int id) {
        try {
            appoinmentRepository.deleteById(id);
            return "Appoinment with id: " + id + " has been deleted";
        } catch (Exception e) {
            e.printStackTrace();
            return "id IS not Present";
        }
    }
}
