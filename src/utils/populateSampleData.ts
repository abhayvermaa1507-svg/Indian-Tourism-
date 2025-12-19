import { populateSampleHotels } from '@/data/sampleHotels';

// Run the population function immediately when this module is imported
populateSampleHotels()
  .then(() => {
    console.log('Sample data population completed');
  })
  .catch((error) => {
    console.error('Error populating sample data:', error);
  });

export {};