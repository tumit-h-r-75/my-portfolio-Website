import React from 'react';
import Zone from '../components/Zone';
import Banner from '../components/Banner';
import About from './About';
import SkillBar from '../components/SkillBar';
import Education from '../components/Education';
import Experience from '../components/Experience';
import TechJourney from '../components/TechJourney/TechJourney';
import Workflow from '../components/Workflow/Workflow';
import ProjectsSection from '../components/ProjectsSection';
import Contact from './Contact';

const Home = () => {
    return (
        <div>
            <Zone>
                <Banner></Banner>
            </Zone>
            <Zone>
                <About></About>
            </Zone>
            <Zone>
                <SkillBar></SkillBar>
            </Zone>
            <Zone>
                <Education></Education>
            </Zone>
            <Zone>
                <Experience></Experience>
            </Zone>
            <Zone>
                <TechJourney></TechJourney>
            </Zone>
            <Zone id="process" className="px-4 sm:px-6 md:px-10 max-w-[96rem] mx-auto">
                <Workflow></Workflow>
            </Zone>
            <Zone>
                <ProjectsSection></ProjectsSection>
            </Zone>
            <Zone>
                <Contact></Contact>
            </Zone>
        </div>
    );
};

export default Home;