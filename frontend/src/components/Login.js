import { useState } from "react";

function Login({ onLogin }) {

  const [username,
    setUsername] =
    useState("");

  const [password,
    setPassword] =
    useState("");

  const login = () => {

    if (
      username === "admin" &&
      password === "admin123"
    ) {

      onLogin();

    } else {

      alert(
        "❌ Invalid Login"
      );

    }

  };

  return (

    <div
      style={{

        minHeight: "100vh",

        display: "flex",

        justifyContent:
          "center",

        alignItems:
          "center",

        color: "white"
      }}
    >

      <div
        style={{

          width: "400px",

          background:
            "rgba(255,255,255,0.08)",

          backdropFilter:
            "blur(15px)",

          border:
            "1px solid rgba(255,255,255,0.15)",

          borderRadius:
            "20px",

          padding:
            "40px",

          boxShadow:
            "0 8px 32px rgba(0,0,0,0.3)",

          textAlign:
            "center"
        }}
      >

        <h1
          style={{
            color:
              "#60a5fa",
            marginBottom:
              "10px"
          }}
        >
          🛡 AI Identity Platform
        </h1>

        <h3
          style={{
            marginBottom:
              "30px"
          }}
        >
          Administrator Login
        </h3>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) =>
            setUsername(
              e.target.value
            )
          }
          style={{

            width: "100%",

            padding:
              "12px",

            marginBottom:
              "15px",

            borderRadius:
              "10px",

            border:
              "1px solid rgba(255,255,255,0.2)",

            background:
              "rgba(255,255,255,0.08)",

            color:
              "white",

            boxSizing:
              "border-box"
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          style={{

            width: "100%",

            padding:
              "12px",

            marginBottom:
              "25px",

            borderRadius:
              "10px",

            border:
              "1px solid rgba(255,255,255,0.2)",

            background:
              "rgba(255,255,255,0.08)",

            color:
              "white",

            boxSizing:
              "border-box"
          }}
        />

        <button
          onClick={login}
          style={{

            width: "100%",

            padding:
              "14px",

            background:
              "#3b82f6",

            color:
              "white",

            border:
              "none",

            borderRadius:
              "10px",

            cursor:
              "pointer",

            fontWeight:
              "bold",

            fontSize:
              "16px"
          }}
        >
          🔐 Login
        </button>

        <p
          style={{
            marginTop:
              "20px",

            color:
              "#94a3b8",

            fontSize:
              "14px"
          }}
        >
          AI-Powered Digital Identity
          & Trust Platform
        </p>

      </div>

    </div>

  );

}

export default Login;