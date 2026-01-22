import React, { useState, useEffect } from "react";
import api from "../api/axios.js";

import { useNavigate } from "react-router-dom";

function Profile() {
  const [user, setUser] = useState("");

  const navigate = useNavigate;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/api/users/profile");

        if (!res) {
          console.log("no data");
        }

        setUser(res.data.user);
        console.log(user);
      } catch (error) {
        console.log(error);
        navigate("/login");
      }
    };

    fetchUser();
  }, [navigate]);
  return <div>Welcome to your Task {user.name}</div>;
}

export default Profile;
