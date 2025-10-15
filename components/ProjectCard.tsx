"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useProjectStore } from "@/store/projectStore"
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  IconButton,
  Box,
  Chip,
} from "@mui/material"
import {
  Delete as DeleteIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material"
import { Project } from "@/types"

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const router = useRouter()
  const { deleteProject } = useProjectStore()
  const [deleting, setDeleting] = useState(false)

  const handleView = () => {
    router.push(`/project/${project.id}`)
  }

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete "${project.name}"?`)) {
      setDeleting(true)
      try {
        await deleteProject(project.id)
      } catch (error) {
        alert("Failed to delete project")
      } finally {
        setDeleting(false)
      }
    }
  }

  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          {project.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          {project.description || "No description"}
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Chip
            label={`${project.tasks?.length || 0} tasks`}
            size="small"
            color="primary"
            variant="outlined"
          />
        </Box>
      </CardContent>
      <CardActions sx={{ justifyContent: "space-between", px: 2, pb: 2 }}>
        <Button size="small" startIcon={<ViewIcon />} onClick={handleView}>
          View Tasks
        </Button>
        <IconButton
          size="small"
          color="error"
          onClick={handleDelete}
          disabled={deleting}
        >
          <DeleteIcon />
        </IconButton>
      </CardActions>
    </Card>
  )
}
