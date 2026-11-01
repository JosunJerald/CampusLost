import React from 'react';
import { AICampusGuardian, AICampusGuardianProps, GuardianVisualState } from './AICampusGuardian';

export type GuardianState = GuardianVisualState;

export interface CampusGuardianOrbProps extends AICampusGuardianProps {}

export const CampusGuardianOrb: React.FC<CampusGuardianOrbProps> = (props) => {
  return <AICampusGuardian {...props} />;
};
