import "./index.css";
import { Component } from "react";

import Navbar from "../Navbar";
import SkillTest from "../SkillTest";

class Home extends Component {
  render() {
    const { skillSets } = this.props;

    return (
      <div>
        <Navbar />
        <div className="home-main-container">
          <h1 className="home-header-heading">Start <span>Prep!</span></h1>
          <ul className="all-skill-lists">
            {skillSets.map((eachSkillSet) => (
              <SkillTest key={eachSkillSet.id} skillSet={eachSkillSet} />
            ))}
          </ul>
        </div>
      </div>
    );
  }
}

export default Home;
