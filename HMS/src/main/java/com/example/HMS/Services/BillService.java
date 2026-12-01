package com.example.HMS.Services;

import com.example.HMS.Models.Bills;
import com.example.HMS.Models.Patiants;
import com.example.HMS.Repositorys.BillRepository;
import com.example.HMS.Repositorys.PatiantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BillService {

    @Autowired
    BillRepository billRepository;

    @Autowired
    PatiantRepository patiantRepository;

    public List<Bills> getAllBills() {
        try {
            return billRepository.findAll();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Bills getBillById(int id) {
        try {
            return billRepository.findById(id).orElse(null);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Bills addBill(Bills bill) {
        try {
            bill.setPatiant(resolvePatiant(bill));
            return billRepository.save(bill);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Bills updateBill(int id, Bills bill) {
        try {
            Optional<Bills> ExistBill = billRepository.findById(id);
            if (ExistBill.isPresent()) {
                Bills b = ExistBill.get();
                b.setPatiant(resolvePatiant(bill));
                b.setAmount(bill.getAmount());
                b.setStatus(bill.getStatus());
                return billRepository.save(b);
            } else {
                return null;
            }
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    private Patiants resolvePatiant(Bills bill) {
        return bill.getPatiant() != null
                ? patiantRepository.findById(bill.getPatiant().getId()).orElse(null)
                : null;
    }

    public String deleteBill(int id) {
        try {
            billRepository.deleteById(id);
            return "Bill Deleted Successfully";
        } catch (Exception e) {
            e.printStackTrace();
            return "Bill is not deleted";
        }
    }
}
