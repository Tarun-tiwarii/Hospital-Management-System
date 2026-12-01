package com.example.HMS.Controllers;

import com.example.HMS.Models.Patiants;
import com.example.HMS.Services.PatiantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class PatiantController {


    @Autowired
    PatiantService patiantService;

    @GetMapping("/AllPatiant")
    public List<Patiants> getAllPatiants() {

        return patiantService.getAllPatiants();
    }

    @PostMapping("/AddPatiant")
    public Patiants createPatiant(@RequestBody Patiants patiant) {

        return patiantService.AddPatiant(patiant);

    }


    @GetMapping("/Patiant/{id}")
    public Patiants FindPatiant(@PathVariable int id){
        return patiantService.FetchPatiantById(id);

    }


    @DeleteMapping("/DeletePatiant/{id}")
    public String DeletePatiant(@PathVariable int id)
    {
        return patiantService.DeletePatiant(id);
         }


    @PutMapping("/UpdatePatiant/{id}")
    public Patiants UpdatePatiant(@PathVariable int id,@RequestBody Patiants patiant)
    {
     return  patiantService.UpdatePatiant(id,patiant);

    }


}
