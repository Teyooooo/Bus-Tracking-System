var numberSeats = document.querySelector("#seats");
var busName = document.querySelector("#lists_bus");

function findTheIndex(busText) {
    let match = busText.match(/\d+/); // Extract number from text
    return match ? parseInt(match[0], 10) - 1 : -1; // Ensure it's valid
}

document.querySelector("#booking").addEventListener("submit", function (event) {
    event.preventDefault();

    const busFairPrice = [250, 220, 200];
    // const busFairPrice = [15, 20, 25];


    if (busName.selectedIndex === 0) {
        alert("Please select a Bus.");
    } else if (numberSeats.value === "" || parseInt(numberSeats.value) <= 0) {
        alert("Please select how many seats.");
    } else {
        let busNameText = getSelectedBusText();
        let index = findTheIndex(busNameText);
        // console.log(busNameText)
        // console.log(index)

        let busID = busNameText.split(' ')[0].toLowerCase() + busNameText.split(' ')[1].toLowerCase();
        // console.log(busID)

        if (index < 0 || index >= busFairPrice.length) {
            alert("Invalid bus selection.");
            return;
        }

        let totalAmountToPay = busFairPrice[index] * parseInt(numberSeats.value);


        window.location.href = "../html/steps.html?busName=" + busID + "&totalAmount=" + totalAmountToPay + "&seats=" + numberSeats.value

        // paymongo(busNameText, totalAmountToPay, numberSeats.value)
        //     .then((result) => {
        //         if (result && result.data && result.data.attributes) {
        //             window.location.href = result.data.attributes.checkout_url;
        //         } else {
        //             console.log("Payment failed or an error occurred.");
        //         }
        //     })
        //     .catch((error) => console.error("Payment error:", error));
    }
});

function getSelectedBusText() {
    const selectElement = document.getElementById("lists_bus");
    return selectElement.options[selectElement.selectedIndex].text;
}

// PayMongo API
// function paymongo(name, price, seats) {
//     const formattedPrice = price * 100;

//     const options = {
//         method: "POST",
//         headers: {
//             accept: "application/json",
//             "content-type": "application/json",
//             authorization: "Basic c2tfdGVzdF9oU3VwUUNiMmJROVlkc3A1TXZiZmRMeHk6",
//         },
//         body: JSON.stringify({
//             data: {
//                 attributes: {
//                     amount: formattedPrice,
//                     description: `${name} - Seats: ${seats}`,
//                     currency: "PHP",
//                 },
//             },
//         }),
//     };

//     return fetch("https://api.paymongo.com/v1/links", options)
//         .then((response) => response.json())
//         .then((data) => {
//             if (data.errors) {
//                 console.error("PayMongo Error:", data.errors);
//                 throw new Error("Payment failed");
//             }
//             console.log("Payment Link Created:", data);
//             return data;
//         });
// }
