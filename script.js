function el(id){ return document.getElementById(id); }

function getLocation(){
  const locText = el("locationText");
  if(!navigator.geolocation){
    if(locText) locText.innerText = "Geolocation not supported";
    return;
  }
  navigator.geolocation.getCurrentPosition((pos)=>{
    let lat = pos.coords.latitude.toFixed(5);
    let lon = pos.coords.longitude.toFixed(5);
    let loc = lat + "," + lon;
    localStorage.setItem("lastLocation", loc);
    if(locText) locText.innerText = "Lat: " + lat + " , Lon: " + lon;
    let mapLink = el("mapLink");
    if(mapLink) mapLink.href = "https://www.google.com/maps?q=" + lat + "," + lon;
  }, ()=>{
    if(locText) locText.innerText = "Please allow location permission";
  });
}

let sosBtn = el("sosBtn");
if(sosBtn){
  sosBtn.addEventListener("click", ()=>{
    let time = new Date().toLocaleString();
    let loc = localStorage.getItem("lastLocation") || "Location not fetched";
    let contacts = JSON.parse(localStorage.getItem("contacts") || "[]");
    let contactNames = contacts.map(c=>c.name).join(", ") || "No contacts - Demo Mode";
    let status = el("statusText");
    if(status){ status.innerText = "Status: SOS SENT - " + time; status.style.color = "red"; }
    let alerts = JSON.parse(localStorage.getItem("alerts") || "[]");
    alerts.unshift({ time: time, location: loc, status: "Sent", contacts: contactNames });
    localStorage.setItem("alerts", JSON.stringify(alerts));
    alert("SILENT SOS SENT (DEMO)\n\nTime: "+time+"\nLocation: "+loc+"\nTo: "+contactNames);
    getLocation();
  });
}

function markSafe(){
  let status = el("statusText");
  if(status){ status.innerText = "Status: Safe - You marked safe"; status.style.color = "lightgreen"; }
  let alerts = JSON.parse(localStorage.getItem("alerts") || "[]");
  if(alerts[0]){ alerts[0].status = "Resolved"; localStorage.setItem("alerts", JSON.stringify(alerts)); }
  alert("Marked as Safe.");
}

function fakeCall(){ alert("Incoming Call from Amma...\nSafety feature to escape uncomfortable situations."); }

function shareWhatsApp(){
  let loc = localStorage.getItem("lastLocation") || "Location not available";
  let msg = "EMERGENCY! I need help. My location: https://www.google.com/maps?q=" + loc + " - Sent via Silent SOS (Demo)";
  window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
}

function addContact(){
  let name = el("cName").value.trim();
  let phone = el("cPhone").value.trim();
  let relation = el("cRelation").value;
  if(!name || !phone){ alert("Enter Name and Phone"); return; }
  if(phone.length < 10){ alert("Enter valid 10-digit phone"); return; }
  let contacts = JSON.parse(localStorage.getItem("contacts") || "[]");
  contacts.push({ name, phone, relation });
  localStorage.setItem("contacts", JSON.stringify(contacts));
  el("cName").value = ""; el("cPhone").value = "";
  showContacts();
}

function showContacts(){
  let list = el("contactList");
  if(!list) return;
  let contacts = JSON.parse(localStorage.getItem("contacts") || "[]");
  if(contacts.length === 0){ list.innerHTML = "No contacts yet"; return; }
  list.innerHTML = contacts.map((c,i)=>`<p>${c.name} - ${c.phone} (${c.relation}) <button onclick="deleteContact(${i})">Delete</button></p>`).join("");
}

function deleteContact(i){
  let contacts = JSON.parse(localStorage.getItem("contacts") || "[]");
  contacts.splice(i,1);
  localStorage.setItem("contacts", JSON.stringify(contacts));
  showContacts();
}

function loadDashboard(){
  let dash = el("alertTable");
  if(!dash) return;
  let alerts = JSON.parse(localStorage.getItem("alerts") || "[]");
  el("totalAlerts").innerText = alerts.length;
  el("activeAlerts").innerText = alerts.filter(a=>a.status=="Sent").length;
  if(alerts.length === 0){ dash.innerHTML = "<tr><td colspan='4'>No alerts yet. Press SOS to test.</td></tr>"; return; }
  dash.innerHTML = alerts.map(a=>`<tr><td>${a.time}</td><td>${a.location}</td><td>${a.contacts}</td><td>${a.status}</td></tr>`).join("");
}

showContacts();
loadDashboard();