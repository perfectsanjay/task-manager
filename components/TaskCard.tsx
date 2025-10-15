"use client"

import { useState } from "react"
import { useTaskStore } from "@/store/taskStore"
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Menu,
  MenuItem,
} from "@mui/material"
import {
  MoreVert as MoreIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from "@mui/icons-material"
import { Task } from "@/types"
import EditTaskDialog from "./EditTaskDialog"

interface TaskCardProps {
  task: Task
}

export default function TaskCard({ task }: TaskCardProps) {
  const { updateTask, deleteTask } = useTaskStore()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [loading, setLoading] = useState(false)
  const [openEditDialog, setOpenEditDialog] = useState(false)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleEdit = () => {
    setOpenEditDialog(true)
    handleMenuClose()
  }

  const handleStatusChange = async (
    newStatus: "todo" | "in-progress" | "done"
  ) => {
    setLoading(true)
    try {
      await updateTask(task.id, { status: newStatus })
    } catch (error) {
      alert("Failed to update task")
    } finally {
      setLoading(false)
      handleMenuClose()
    }
  }

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      setLoading(true)
      try {
        await deleteTask(task.id)
      } catch (error) {
        alert("Failed to delete task")
      } finally {
        setLoading(false)
        handleMenuClose()
      }
    }
  }

  const getStatusColor = () => {
    switch (task.status) {
      case "todo":
        return "default"
      case "in-progress":
        return "primary"
      case "done":
        return "success"
      default:
        return "default"
    }
  }

  return (
    <Card sx={{ position: "relative" }}>
      <CardContent>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "start",
          }}
        >
          <Typography variant="h6" component="h3" sx={{ flexGrow: 1, pr: 1 }}>
            {task.title}
          </Typography>
          <IconButton size="small" onClick={handleMenuOpen} disabled={loading}>
            <MoreIcon />
          </IconButton>
        </Box>

        {task.dueDate && (
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 1 }}
          >
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </Typography>
        )}
      </CardContent>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem disabled>Move to:</MenuItem>
        {task.status !== "todo" && (
          <MenuItem onClick={() => handleStatusChange("todo")}>To Do</MenuItem>
        )}
        {task.status !== "in-progress" && (
          <MenuItem onClick={() => handleStatusChange("in-progress")}>
            In Progress
          </MenuItem>
        )}
        {task.status !== "done" && (
          <MenuItem onClick={() => handleStatusChange("done")}>Done</MenuItem>
        )}
        <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      <EditTaskDialog
        open={openEditDialog}
        onClose={() => setOpenEditDialog(false)}
        task={task}
      />
    </Card>
  )
}
