package main

import(
	"net/http"
	"fmt"
	"log"
	"github.com/rs/cors"
)
func main(){
	db, err:=ConnectDB()
	if err != nil {
		log.Fatal(err)
	}

fmt.Println("DB接続成功")

	mux := http.NewServeMux()
	mux.HandleFunc("/health",ListHandler)
	mux.HandleFunc("/api/reports",CreateReportHandler(db))
	mux.HandleFunc("/api/reports/list",GetReportsHandler(db))

	c := cors.New(cors.Options{
		AllowedOrigins: []string{"http://localhost:3001"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE"},
		AllowedHeaders: []string{"Content-Type"},
	})
	handler := c.Handler(mux)
	http.ListenAndServe(":3000", handler)
}

func ListHandler(w http.ResponseWriter, r *http.Request){
	fmt.Fprintf(w, "Hello World")
}



