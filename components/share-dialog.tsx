"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { RadioGroup, RadioGroupItem } from "./ui/radio-group"
import { Copy, Check } from "lucide-react"

interface ShareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  shareLink: string
  onGenerateLink: (permission: "view" | "edit") => void
}

export function ShareDialog({ open, onOpenChange, shareLink, onGenerateLink }: ShareDialogProps) {
  const [permission, setPermission] = useState<"view" | "edit">("view")
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleGenerate = () => {
    onGenerateLink(permission)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Flow Chart</DialogTitle>
          <DialogDescription>Generate a shareable link with specific permissions</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Permission</Label>
            <RadioGroup value={permission} onValueChange={(value) => setPermission(value as "view" | "edit")}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="view" id="view" />
                <Label htmlFor="view" className="font-normal">
                  View-only - Others can view but not edit
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="edit" id="edit" />
                <Label htmlFor="edit" className="font-normal">
                  Editable - Others can view and edit
                </Label>
              </div>
            </RadioGroup>
          </div>

          {shareLink ? (
            <div className="space-y-2">
              <Label>Share Link</Label>
              <div className="flex gap-2">
                <Input value={shareLink} readOnly />
                <Button size="icon" onClick={handleCopy} variant="outline" className="bg-transparent">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          ) : (
            <Button onClick={handleGenerate} className="w-full">
              Generate Share Link
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
