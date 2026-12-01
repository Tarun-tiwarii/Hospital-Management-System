package com.example.HMS.Services;

import com.example.HMS.Models.Doctors;
import com.example.HMS.Models.Patiants;
import com.example.HMS.Repositorys.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.print.Doc;
import java.util.List;
import java.util.Optional;

@Service
public class DoctorService {


    @Autowired
    DoctorRepository doctorRepository;

    public List<Doctors> FetchAllDoctors() {

        try {
            return doctorRepository.findAll();
        }
        catch (Exception e){
            e.printStackTrace();
            return null;
        }
    }

    public Doctors FetchDoctor(int id)
    {
        try {
            return  doctorRepository.findById(id).get();
        }
        catch (Exception e){
            e.printStackTrace();
            return null;
        }
    }

    public Doctors UpdateDoctor(int id, Doctors doctors) {
        try{
            Optional<Doctors> ExistDoctor= doctorRepository .findById(id);
            if(doctorRepository.existsById(id)) {
               Doctors d = ExistDoctor.get();
                d.setName(doctors.getName());
                d.setSpeciality(doctors.getSpeciality());

                return doctorRepository .save(d);

            }else{
                return null;
            }
        }catch (Exception e){
            e.printStackTrace();
            return null;
        }
    }

    public Doctors AddDoctor(Doctors doctors) {

        try{
           return doctorRepository.save(doctors);
        }
        catch (Exception e){
            e.printStackTrace();
            return null;
        }
    }

    public String  DeleteDoctor(int id) {

        try{
            doctorRepository.deleteById(id);
            return "Doctor has been deleted";
        }
        catch (Exception e){
            e.printStackTrace();
            return "Doctor is not deleted";
        }
    }
}
