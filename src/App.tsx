import AppRoutes from "./routes/AppRoutes";
import useTaskReminder from "./hooks/useTaskReminder";

const App = () => {
  useTaskReminder(); 
  return <AppRoutes />;
};

export default App;
