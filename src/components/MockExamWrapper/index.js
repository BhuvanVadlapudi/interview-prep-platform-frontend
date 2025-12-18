import { useLocation } from "react-router-dom";
import MockExam from "../MockExam";

const MockExamWrapper = () => {
  const location = useLocation();
  return <MockExam location={location} />;
};

export default MockExamWrapper