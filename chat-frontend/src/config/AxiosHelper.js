import axios from "axios";
export const BASE_URL="http://localhost:8080"
export const httpClient = axios.create(
  {
    baseURL : BASE_URL,
  }
);

//Axios is a JavaScript library used to make HTTP requests (like GET, POST, PUT, DELETE) from:::
//your React frontend to a backend API,
//or from Node.js to another server.