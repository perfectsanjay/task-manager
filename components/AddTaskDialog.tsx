"use client"

import { useState } from "react"
import { useTaskStore } from "@/store/taskStore"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material"

interface AddTaskDialogProps {
  open: boolean
  onClose: () => void
  projectId: string
}

export default function AddTaskDialog({
  open,
  onClose,
  projectId,
}: AddTaskDialogProps) {
  const { addTask } = useTaskStore()
  const [title, setTitle] = useState("")
  const [status, setStatus] = useState<"todo" | "in-progress" | "done">("todo")
  const [dueDate, setDueDate] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Task title is required")
      return
    }

    setLoading(true)
    try {
      await addTask({
        title: title.trim(),
        status,
        dueDate: dueDate || undefined,
        projectId,
      })
      setTitle("")
      setStatus("todo")
      setDueDate("")
      onClose()
    } catch (err: any) {
      setError(err.message || "Failed to create task")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setTitle("")
      setStatus("todo")
      setDueDate("")
      setError("")
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Create New Task</DialogTitle>
        <DialogContent>
          <TextField
            label="Task Title"
            fullWidth
            margin="normal"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            error={!!error}
            helperText={error}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Status</InputLabel>
            <Select
              value={status}
              label="Status"
              onChange={(e) =>
                setStatus(e.target.value as "todo" | "in-progress" | "done")
              }
            >
              <MenuItem value="todo">To Do</MenuItem>
              <MenuItem value="in-progress">In Progress</MenuItem>
              <MenuItem value="done">Done</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Due Date"
            type="date"
            fullWidth
            margin="normal"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            InputLabelProps={{
              shrink: true,
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
