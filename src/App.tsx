import { AppRouter } from "./routes/AppRouter";
import { ApiStatusBanner } from "./components/ApiStatusBanner";
import { AuthProvider } from "./contexts/AuthContext";
import { CategoryProvider } from "./contexts/CategoryContext";
import { TaskProvider } from "./contexts/TaskContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { TagProvider } from "./contexts/TagContext";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CategoryProvider>
          <TagProvider>
          <TaskProvider>
            <ApiStatusBanner />
            <AppRouter />
          </TaskProvider>
          </TagProvider>
        </CategoryProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
