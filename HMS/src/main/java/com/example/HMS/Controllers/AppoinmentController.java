package com.example.HMS.Controllers;

import com.example.HMS.Models.Appoinments;
import com.example.HMS.Services.AppoinmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class AppoinmentController {


    @Autowired
    AppoinmentService appoinmentService;

    @GetMapping("/AllAppoinment")
    public List<Appoinments> getAllAppoinments() {
        return appoinmentService.GetAllAppoinments();
    }

    @GetMapping("/Appoinment/{id}")
    public  Appoinments getAppoinmentById(@RequestParam int id) {
        return appoinmentService.GetAppoinmentById(id);
    }

    @PostMapping("/AddAppoinment")
    public Appoinments addAppoinments(@RequestBody Appoinments appoinments) {

        return appoinmentService.AddAppoinment(appoinments);
    }

    @PutMapping("/UpdateAppoinment/{id}")
    public Appoinments updateAppoinments(@PathVariable int id,@RequestBody Appoinments appoinments) {
        return appoinmentService.UpdateAppoinment(id,appoinments);
    }

    @DeleteMapping("/DeleteAppoinment/{id}")
    public String deleteAppoinments(@PathVariable int id) {
       return appoinmentService.DeleteAppoinment(id);
    }

}
