package main

import(
	"database/sql"
	"time"
)

type Report struct{
	ID    			int
	Name 			string
	ReportDate 		time.Time
	TodayTask 		string
	TomorrowTask 	string
	Problem 		string
	Resolved		string
	CreatedAt 		time.Time
}

func CreateReport(db *sql.DB, r Report) error {
	_,err:=db.Exec(
		"INSERT INTO reports (name, report_date, today_task, tomorrow_task, problem, resolved) VALUES($1, $2, $3, $4, $5, $6)",
		r.Name, r.ReportDate, r.TodayTask, r.TomorrowTask, r.Problem, r.Resolved,
	)
	if err!=nil{
		return err
	}
	return nil
}
func GetReports(db *sql.DB) ([]Report, error) {
	rows, err := db.Query("SELECT id, name, report_date, today_task, tomorrow_task, problem, resolved, created_at FROM reports ORDER BY report_date DESC")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	reports := []Report{}
	for rows.Next() {
		var r Report
		err := rows.Scan(&r.ID, &r.Name, &r.ReportDate, &r.TodayTask, &r.TomorrowTask, &r.Problem, &r.Resolved, &r.CreatedAt)
		if err != nil {
			return nil, err
		}
		reports = append(reports, r)
	}
	return reports, nil
}