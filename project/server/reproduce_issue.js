// using global fetch


async function register() {
    try {
        const response = await fetch('http://localhost:3002/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: "Test User 5",
                email: "testuser5@example.com",
                password: "password123",
                role: "Employee"
            })
        });

        const data = await response.json().catch(e => null); // Handle non-JSON response
        console.log("Status:", response.status);
        console.log("Body:", data);

        if (!response.ok) {
            console.log("Response text (if not json):", await response.text().catch(e => ""));
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

register();
