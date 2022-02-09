import { CatchBoundaryComponent } from '@remix-run/react/routeModules';

// (todo): Add support for catch boundary
let DefaultCatchBoundary: CatchBoundaryComponent = () => {
  return <div>Excepted Error Occurred Please Handle!</div>;
};

export { DefaultCatchBoundary };
