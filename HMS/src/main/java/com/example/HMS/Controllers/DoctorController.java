package com.example.HMS.Controllers;

import com.example.HMS.Models.Doctors;
import com.example.HMS.Services.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class DoctorController {


    @Autowired
    DoctorService  doctorService;

    @GetMapping("/AllDoctor")
    public List<Doctors> getAllDoctors() {
        return doctorService.FetchAllDoctors();
    }


    @GetMapping("/Doctor/{id}")
    public Doctors getDoctorById(@PathVariable int id) {
        return doctorService.FetchDoctor(id);
    }

    @PostMapping("/AddDoctor")
    public Doctors addDoctor(@RequestBody Doctors doctor) {
        return doctorService.AddDoctor(doctor);
    }

    @PutMapping("/UpdateDoctor/{id}")
    public Doctors updateDoctor(@PathVariable int id,@RequestBody Doctors doctor)
    {
        return doctorService.UpdateDoctor(id, doctor);
    }

    @DeleteMapping("/DeleteDoctor/{id}")
    public String deleteDoctor(@PathVariable int id)
    {
        return doctorService.DeleteDoctor(id);
    }


}
