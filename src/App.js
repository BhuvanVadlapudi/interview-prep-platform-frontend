import { BrowserRouter, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";
import Login from "./components/Login";
import Home from "./components/Home";
import Register from "./components/Register";
import SkillExam from "./components/SkillExam";
import Profile from "./components/Profile";
import MockExamWrapper from "./components/MockExamWrapper";

const skillSets = [
  { id: 1, value: "HTML", label: "HTML" },
  { id: 2, value: "CSS", label: "CSS" },
  { id: 3, value: "JavaScript", label: "JavaScript" },
  { id: 4, value: "ReactJS", label: "React" },
  { id: 5, value: "NodeJS", label: "Node.js" },
  { id: 6, value: "ExpressJS", label: "Express" },
  { id: 7, value: "MongoDB", label: "MongoDB" },
  { id: 8, value: "DSA", label: "Data Structures & Algorithms" },
];

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Home skillSets={skillSets} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/skill/:skillId"
        element={
          <ProtectedRoute>
            <SkillExam skillSets={skillSets} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mock"
        element={
          <ProtectedRoute>
            <MockExamWrapper />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
    </Routes>
  </BrowserRouter>
);

export default App;
