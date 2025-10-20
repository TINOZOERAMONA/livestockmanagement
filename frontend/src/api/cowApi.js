const BASE_URL = "http://localhost/practicewebsite/BACKEND/cows";

export async function getCows() {
  const response = await fetch(`${BASE_URL}/get_cows.php`);
  return await response.json();
}

export async function addCow(cowData) {
  const response = await fetch(`${BASE_URL}/add_cows.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cowData)
  });
  return await response.json();
}

export async function updateCow(cowData) {
  const response = await fetch(`${BASE_URL}/update_cow.php`, {
    method: "POST", // you can still use POST instead of PUT
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cowData)
  });
  return await response.json();
}

export async function deleteCow(cowid) {
  const response = await fetch(`${BASE_URL}/delete_cow.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cowid })
  });
  return await response.json();
}
