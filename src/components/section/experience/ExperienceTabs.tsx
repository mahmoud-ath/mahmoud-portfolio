'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, GraduationCap, Award } from 'lucide-react';
import SectionHeader from '../../layout/SectionHeader';
import WorkExperience from './tabs/WorkExperience';
import Education from './tabs/Education';
import Certifications from './tabs/Certifications';
import { TabType, tabs,} from '../../../lib/types/Experience_Section';
import {
  getJourney,
  JOURNEY_FALLBACK,
  JourneyData,
  pickLatestJourneyId,
} from '../../../lib/api/journeyAPI';
// Icon mapping for Lucide icons
const iconComponents = {
  Briefcase,
  GraduationCap,
  Award,
} as const;

const renderEmptyState = (message: string) => (
  <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-10 text-center text-sm text-slate-500 shadow-sm backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-400">
    {message}
  </div>
);

const ExperienceTabs: React.FC = () => {
  const [journey, setJourney] = useState<JourneyData>(JOURNEY_FALLBACK);
  const [activeTab, setActiveTab] = useState<TabType>('experience');
  const [activeExperienceId, setActiveExperienceId] = useState(() => pickLatestJourneyId(JOURNEY_FALLBACK.experience));
  const [activeEducationId, setActiveEducationId] = useState(() => pickLatestJourneyId(JOURNEY_FALLBACK.education));
  const [activeCertificationId, setActiveCertificationId] = useState(() => pickLatestJourneyId(JOURNEY_FALLBACK.certifications));

  // Once the visitor picks an entry themselves we stop re-selecting for them.
  const userPickedExperienceRef = useRef(false);
  const userPickedEducationRef = useRef(false);
  const userPickedCertificationRef = useRef(false);

  const handleExperienceChange = (id: string) => {
    userPickedExperienceRef.current = true;
    setActiveExperienceId(id);
  };

  const handleEducationChange = (id: string) => {
    userPickedEducationRef.current = true;
    setActiveEducationId(id);
  };

  const handleCertificationChange = (id: string) => {
    userPickedCertificationRef.current = true;
    setActiveCertificationId(id);
  };

  useEffect(() => {
    let cancelled = false;

    getJourney()
      .then((data) => {
        if (cancelled) return;
        setJourney(data);

        // The initial selection comes from the bundled fallback, so once the
        // real data arrives default to the newest entry (unless the visitor
        // already chose one).
        if (!userPickedExperienceRef.current) {
          setActiveExperienceId(pickLatestJourneyId(data.experience));
        }
        if (!userPickedEducationRef.current) {
          setActiveEducationId(pickLatestJourneyId(data.education));
        }
        if (!userPickedCertificationRef.current) {
          setActiveCertificationId(pickLatestJourneyId(data.certifications));
        }
      })
      .catch((error) => console.error('Failed to load journey data:', error));

    return () => {
      cancelled = true;
    };
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'experience':
        if (journey.experience.length === 0) return renderEmptyState('No work experience has been added yet.');
        return (
          <WorkExperience
            data={journey.experience}
            activeId={activeExperienceId}
            onItemChange={handleExperienceChange}
          />
        );
      case 'education':
        if (journey.education.length === 0) return renderEmptyState('No education entries have been added yet.');
        return (
          <Education
            data={journey.education}
            activeId={activeEducationId}
            onItemChange={handleEducationChange}
          />
        );
      case 'certifications':
        if (journey.certifications.length === 0) return renderEmptyState('No certifications have been added yet.');
        return (
          <Certifications
            data={journey.certifications}
            activeId={activeCertificationId}
            onItemChange={handleCertificationChange}
          />
        );
      default:
        return null;
    }
  };

  return (
    <section 
      id="experience" 
      className="min-h-screen flex items-center justify-center py-20 px-4 md:px-8  dark:bg-slate-950"
    >
      <div className="w-full max-w-6xl">
        <SectionHeader title="My Journey" />
        
        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl p-1.5 shadow-sm border border-white/80 dark:border-slate-700/80 inline-flex">
            {tabs.map((tab) => {
              const IconComponent = iconComponents[tab.icon];
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-green-700 rounded-xl"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className={`relative z-10 flex items-center gap-2 ${activeTab === tab.id ? 'text-white' : ''}`}>
                    <IconComponent className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ExperienceTabs;
