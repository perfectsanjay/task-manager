"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuthStore } from "@/store/authStore"
import { useProjectStore } from "@/store/projectStore"
import { useTaskStore } from "@/store/taskStore"
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  IconButton,
  Chip,
} from "@mui/material"
import { ArrowBack as BackIcon, Add as AddIcon } from "@mui/icons-material"
import TaskCard from "@/components/TaskCard"
import AddTaskDialog from "@/components/AddTaskDialog"

export default function ProjectDetailPage() {
  const router = useRouter()
  const params = useParams()
  const projectId = params?.id as string

  const { token } = useAuthStore()
  const { projects } = useProjectStore()
  const { tasks, fetchTasks } = useTaskStore()
  const [openAddTask, setOpenAddTask] = useState(false)
  const [project, setProject] = useState<any>(null)

  useEffect(() => {
    if (!token) {
      router.push("/login")
      return
    }

    if (projectId) {
      fetchTasks(projectId)
    }
  }, [projectId, token, fetchTasks, router])

  useEffect(() => {
    const foundProject = projects.find((p) => p.id === projectId)
    setProject(foundProject)
  }, [projects, projectId])

  const handleBack = () => {
    router.push("/dashboard")
  }

  const todoTasks = tasks.filter((t) => t.status === "todo")
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress")
  const doneTasks = tasks.filter((t) => t.status === "done")

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={handleBack}
            sx={{ mr: 2 }}
          >
            <BackIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {project?.name || "Project Details"}
          </Typography>
          <Button
            color="inherit"
            startIcon={<AddIcon />}
            onClick={() => setOpenAddTask(true)}
          >
            Add Task
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {project?.description && (
          <Typography variant="body1" color="text.secondary" paragraph>
            {project.description}
          </Typography>
        )}

        <Grid container spacing={3}>
          {/* Todo Column */}
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: "#f5f5f5", minHeight: 300 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Chip label="To Do" color="default" sx={{ mr: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {todoTasks.length}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {todoTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                  {todoTasks.length === 0 && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      align="center"
                    >
                      No tasks
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* In Progress Column */}
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: "#e3f2fd", minHeight: 300 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Chip label="In Progress" color="primary" sx={{ mr: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {inProgressTasks.length}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {inProgressTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                  {inProgressTasks.length === 0 && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      align="center"
                    >
                      No tasks
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Done Column */}
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: "#e8f5e9", minHeight: 300 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <Chip label="Done" color="success" sx={{ mr: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {doneTasks.length}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {doneTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                  {doneTasks.length === 0 && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      align="center"
                    >
                      No tasks
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <AddTaskDialog
        open={openAddTask}
        onClose={() => setOpenAddTask(false)}
        projectId={projectId}
      />
    </>
  )
}
