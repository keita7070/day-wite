package main

import(
	"database/sql"
	"encoding/json"
	"net/http"
	"fmt"
)

func CreateReportHandler(db *sql.DB) http.HandlerFunc{
	return func(w http.ResponseWriter, r *http.Request){
		var report Report

		err := json.NewDecoder(r.Body).Decode(&report)
		if err !=nil{
			http.Error(w, "エラーメッセージ", http.StatusBadRequest)
			return
		}   
		err = CreateReport(db, report)
		if err != nil{
			fmt.Println("CreateReportエラー", err)
			http.Error(w, "エラーメッセージ", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
        w.WriteHeader(http.StatusCreated)
        json.NewEncoder(w).Encode(report)
	}
}

func GetReportsHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		reports, err := GetReports(db)
		if err != nil {
			http.Error(w, "エラーメッセージ", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(reports)
	}
}