'use client';
import * as React from 'react';
import * as FlexmonsterReact from 'react-flexmonster';
import Flexmonster from 'flexmonster';

type PivotProps = Flexmonster.Params & {
  ref?: React.Ref<FlexmonsterReact.Pivot>;
};

const PivotWrapper: React.FC<PivotProps> = ({ ref, ...fmConfigs }) => {
  return <FlexmonsterReact.Pivot {...fmConfigs} ref={ref} />;
};

export default PivotWrapper;
