import { ref, onValue} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-database.js";
import { db } from "../js/firebaseDB.js";

const p_lat = document.querySelector("#lat")
const p_lng = document.querySelector("#lng")
const p_time =document.querySelector("#time")
const table = document.querySelector("#coordinates")


function getTime(){
    const currentDate = new Date();
    const currentTime = currentDate.toLocaleTimeString('en-US',{ hour12: false }); // Returns time in HH:MM:SS format
    return currentTime
}

function appendNewDataToTable(){
    let tbody = table.querySelector("#tbody")

    tbody.insertAdjacentHTML('afterbegin', `            
        <tr>
            <td>${p_lat.textContent}</td>
            <td>${p_lng.textContent}</td>
            <td>${p_time.textContent}</td>
        </tr>`)
}

function downloadCSV() {
    let csvContent = "";
    
    for (let row of table.rows) {
        let rowData = [];
        for (let cell of row.cells) {
            rowData.push(cell.textContent);
        }
        csvContent += rowData.join(",") + "\n";
    }

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "table.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

let bus_id = "bus1"
let currentBusRef = ref(db, bus_id)

onValue(currentBusRef, 
(snapshot) => {
    if (snapshot.exists()) {
        const data = snapshot.val()
        p_lat.textContent = data.location.lat
        p_lng.textContent = data.location.lng
        p_time.textContent = getTime()

        appendNewDataToTable()

    } else {
        console.log(`Can't find data for bus ${bus_id}!`)
    }}, 
(error) => {
    console.error("Error fetching data:", error)
})

document.querySelector("#download-btn").addEventListener("click", ()=>{
    let csvContent = "";
    
    for (let row of table.rows) {
        let rowData = [];
        for (let cell of row.cells) {
            rowData.push(cell.textContent);
        }
        csvContent += rowData.join(",") + "\n";
    }

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "table.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
})