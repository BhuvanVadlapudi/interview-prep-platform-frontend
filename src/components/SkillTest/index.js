import { useNavigate } from "react-router-dom";
import "./index.css";

const SkillTest = (props) => {
  const { skillSet } = props;
  const { id, label, value } = skillSet;

  const navigate = useNavigate();

  const onClickSkill = () => {
    navigate(`/skill/${id}`);
  };

  return (
    <li className="each-skill-list-item" onClick={onClickSkill}>
      <h1 className="each-skill-list-name">{label}</h1>
    </li>
  );
};

export default SkillTest;
