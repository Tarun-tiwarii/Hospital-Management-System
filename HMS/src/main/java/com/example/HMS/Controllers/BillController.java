package com.example.HMS.Controllers;

import com.example.HMS.Models.Bills;
import com.example.HMS.Services.BillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class BillController {

    @Autowired
    BillService billService;

    @GetMapping("/AllBill")
    public List<Bills> getAllBills() {
        return billService.getAllBills();
    }

    @GetMapping("/Bill/{id}")
    public Bills getBillById(@PathVariable int id) {
        return billService.getBillById(id);
    }

    @PostMapping("/AddBill")
    public Bills addBill(@RequestBody Bills bill) {
        return billService.addBill(bill);
    }

    @PutMapping("/UpdateBill/{id}")
    public Bills updateBill(@PathVariable int id,@RequestBody Bills bill) {
        return billService.updateBill(id,bill);
    }

    @DeleteMapping("/DeleteBill/{id}")
    public String deleteBillById(@PathVariable int id) {
        return billService.deleteBill(id);
    }



}
