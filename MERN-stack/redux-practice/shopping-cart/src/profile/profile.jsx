
import React, { useState } from "react";

function Profile({ user, onUpdate, onLogout }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [editing, setEditing] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      alert("Please fill all fields!");
      return;
    }

    onUpdate({
      ...user,
      name: name.trim(),
      email: email.trim(),
    });

    setEditing(false);
    alert("Profile updated successfully!");
  };

  return (
    <div className="profile-card">
      <h2>My Profile 👩🏻</h2>

      {editing ? (
        <form onSubmit={handleSave}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            required
          />

          <button type="submit">Save Changes</button>

          <button
            type="button"
            onClick={() => {
              setName(user.name);
              setEmail(user.email);
              setEditing(false);
            }}
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>

          <button onClick={() => setEditing(true)}>
            Edit Profile ✏️
          </button>

          <button onClick={onLogout}>
            Logout
          </button>
        </>
      )}
    </div>
  );
}

export default Profile;

