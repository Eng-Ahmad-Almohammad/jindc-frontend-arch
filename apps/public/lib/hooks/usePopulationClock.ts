import { useState, useEffect } from 'react';

interface PopulationStats {
  totalPopulation: number;
  malePopulation: number;
  femalePopulation: number;
  malePercentage: number;
  femalePercentage: number;
  currentDate: Date;
}

const INITIAL_POPULATION = 11911620;
const MALE_PERCENTAGE = 57.56;
const FEMALE_PERCENTAGE = 42.44;
const GROWTH_RATE_PER_SECOND = 0.5;

export function usePopulationClock(): PopulationStats {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [totalPopulation, setTotalPopulation] = useState(INITIAL_POPULATION);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
      setTotalPopulation((prev) => prev + GROWTH_RATE_PER_SECOND);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const malePopulation = Math.floor(totalPopulation * (MALE_PERCENTAGE / 100));
  const femalePopulation = Math.floor(
    totalPopulation * (FEMALE_PERCENTAGE / 100)
  );

  return {
    totalPopulation,
    malePopulation,
    femalePopulation,
    malePercentage: MALE_PERCENTAGE,
    femalePercentage: FEMALE_PERCENTAGE,
    currentDate,
  };
}
