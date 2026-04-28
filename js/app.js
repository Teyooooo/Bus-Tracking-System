import { ref, onValue, off} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-database.js";
import { db } from "./firebaseDB.js";

let currentBusRef = null;
let currentBusId = null;
var lat, lng, vacant_chairs, previous_marker, busName;
const selectElement = document.querySelector('#bus_location_select');


function listenForBusData(bus_id) {
    // If we're already listening to a different bus, stop that listener
    if (currentBusRef && currentBusId !== bus_id) {
        off(currentBusRef);
        // console.log(`Stopped listening to bus ${currentBusId}`);
    }

    // Set up the new listener
    currentBusId = bus_id;
    currentBusRef = ref(db, bus_id);

    onValue(currentBusRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            busName = data.busName;
            lat = data.location.lat;
            lng = data.location.lng;
            vacant_chairs = data.vacant_chairs;
            // console.log(`${lat} ${lng} ${vacant_chairs}`);
            showMarker(lat, lng, vacant_chairs, bus_id);
        } else {
            // console.log(`Can't find data for bus ${bus_id}!`);
        }
    }, (error) => {
        console.error("Error fetching data:", error);
    });

    // console.log(`Now listening to bus ${bus_id}`);
}

function removeDiv() {
    const parent = document.getElementById('map_placeholder');
    const child = document.getElementById('map_overlay');
    if (child) {
        parent.removeChild(child);
    }
}

function showMarker(lat, lng, vacant_chairs, busID){
    // Remove the previous marker if it exists
    if (previous_marker) {
        map.removeLayer(previous_marker);
    }
    //Display the Marker in the map
    var marker = L.marker([lat, lng], 
                    {title: busID})
            .addTo(map)
            .bindPopup(`<table id="popup">
                            <tr>
                                <td>🚍 Bus Name</td> 
                                <td>${busName} </td>
                            </tr>
                            <tr>
                                <td>💺 Vacant Seats</td>
                                <td>${vacant_chairs}</td>
                            </tr>
                        </table>`)
            .openPopup();

    map.panTo([lat,lng]); // pass lat & long
    map.setZoom(15); // zoom percentage
    map.setView([lat, lng]);
    previous_marker = marker;
    removeDiv();
}

const map = L.map('map', { zoomControl: false }); 
map.setView([10.2825, 123.7033], 20); 
map.setZoom(0);

// Sets map data source and associates with map
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    minZoom: 15 ,
    maxZoom: 15 ,
    attribution: '© OpenStreetMap'
}).addTo(map); 

// Add an event listener for the 'change' event
selectElement.addEventListener('change', function() {
    const selectedOption = this.value;
    // console.log(`You selected: ${selectedOption}`);
    listenForBusData(selectedOption);
});