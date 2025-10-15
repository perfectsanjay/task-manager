"use client"

import { useState, useEffect } from "react"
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
import { Task } from "@/types"

interface EditTaskDialogProps {
  open: boolean
  onClose: () => void
  task: Task | null
}

export default function EditTaskDialog({
  open,
  onClose,
  task,
}: EditTaskDialogProps) {
  const { updateTask } = useTaskStore()
  const [title, setTitle] = useState("")
  const [status, setStatus] = useState<"todo" | "in-progress" | "done">("todo")
  const [dueDate, setDueDate] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Reset form when task changes or dialog opens
  useEffect(() => {
    if (task && open) {
      setTitle(task.title)
      setStatus(task.status)
      setDueDate(task.dueDate ? task.dueDate.split("T")[0] : "")
      setError("")
    }
  }, [task, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Task title is required")
      return
    }

    if (!task) return

    setLoading(true)
    try {
      await updateTask(task.id, {
        title: title.trim(),
        status,
        dueDate: dueDate || undefined,
      })
      onClose()
    } catch (err: any) {
      setError(err.message || "Failed to update task")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setError("")
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Edit Task</DialogTitle>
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
            {loading ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
