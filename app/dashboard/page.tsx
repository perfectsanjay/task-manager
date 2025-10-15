"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/authStore"
import { useProjectStore } from "@/store/projectStore"
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Grid,
  Card,
} from "@mui/material"
import { Add as AddIcon, ExitToApp as LogoutIcon } from "@mui/icons-material"
import ProjectCard from "@/components/ProjectCard"
import AddProjectDialog from "@/components/AddProjectDialog"

export default function DashboardPage() {
  const router = useRouter()
  const { user, logout, token, setUser, setToken } = useAuthStore()
  const { projects, fetchProjects } = useProjectStore()
  const [openAddProject, setOpenAddProject] = useState(false)

  useEffect(() => {
    // Check for token in localStorage on mount
    if (typeof window !== "undefined") {
      const storedToken = localStorage.getItem("authToken")
      if (storedToken && !token) {
        setToken(storedToken)
        document.cookie = `authToken=${storedToken}; path=/; max-age=86400; SameSite=Lax`
      } else if (!storedToken && !token) {
        router.push("/login")
        return
      }
    }
  }, [token, setToken, router])

  useEffect(() => {
    if (token) {
      fetchProjects()
    }
  }, [fetchProjects, token])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Task Manager Dashboard
          </Typography>
          <Typography variant="body1" sx={{ mr: 2 }}>
            {user?.email}
          </Typography>
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Typography variant="h4" component="h1">
            My Projects
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenAddProject(true)}
          >
            New Project
          </Button>
        </Box>

        {projects.length === 0 ? (
          <Card sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h6" color="text.secondary">
              No projects yet. Create your first project!
            </Typography>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {projects.map((project) => (
              <Grid item xs={12} md={6} lg={4} key={project.id}>
                <ProjectCard project={project} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <AddProjectDialog
        open={openAddProject}
        onClose={() => setOpenAddProject(false)}
      />
    </>
  )
}
