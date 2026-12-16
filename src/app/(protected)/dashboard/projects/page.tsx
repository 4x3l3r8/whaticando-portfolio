"use client";

import {
  Box, Button, Checkbox, Flex, FormControl, FormLabel, Heading, HStack, Input, Modal, ModalBody,
  ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, Stack, Switch,
  Table, Tbody, Td, Textarea, Th, Thead, Tr, useDisclosure, useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { api } from "@/trpc/react";
import { useUploadThing } from "@/utils/uploadthing";

type FormState = {
  id?: string;
  title: string;
  description: string;
  imageUrl: string;
  projectUrl: string;
  githubUrl: string;
  technologies: string;
  startDate: string;
  endDate: string;
  published: boolean;
};

const emptyForm: FormState = {
  title: "", description: "", imageUrl: "", projectUrl: "", githubUrl: "",
  technologies: "", startDate: "", endDate: "", published: false,
};

const toDateInput = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function ProjectsManager() {
  const toast = useToast();
  const utils = api.useUtils();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState<FormState>(emptyForm);

  const { startUpload, isUploading } = useUploadThing("projectImage", {
    onClientUploadComplete: (res) => {
      const url = res?.[0]?.url;
      if (url) setForm((f) => ({ ...f, imageUrl: url }));
      toast({ title: "Image uploaded", status: "success" });
    },
    onUploadError: (e) => {
      toast({ title: "Upload failed", description: e.message, status: "error" });
    },
  });

  const { data: projects, isLoading } = api.project.getAll.useQuery();

  const invalidate = async () => {
    await utils.project.getAll.invalidate();
  };

  const createMutation = api.project.create.useMutation({
    onSuccess: async () => { await invalidate(); onClose(); toast({ title: "Project created", status: "success" }); },
    onError: (e) => toast({ title: "Error", description: e.message, status: "error" }),
  });
  const updateMutation = api.project.update.useMutation({
    onSuccess: async () => { await invalidate(); onClose(); toast({ title: "Project updated", status: "success" }); },
    onError: (e) => toast({ title: "Error", description: e.message, status: "error" }),
  });
  const deleteMutation = api.project.delete.useMutation({
    onSuccess: async () => { await invalidate(); toast({ title: "Project deleted", status: "info" }); },
  });
  const publishMutation = api.project.setPublished.useMutation({
    onSuccess: async () => { await invalidate(); },
  });
  const syncMutation = api.github.sync.useMutation({
    onSuccess: async (res) => {
      await invalidate();
      toast({ title: "GitHub sync complete", description: `${res.created} created, ${res.updated} updated, ${res.skipped} skipped`, status: "success" });
    },
    onError: (e) => {
      toast({ title: "Sync failed", description: e.message, status: "error" });
    },
  });

  const openNew = () => { setForm(emptyForm); onOpen(); };
  const openEdit = (p: NonNullable<typeof projects>[number]) => {
    setForm({
      id: p.id, title: p.title, description: p.description,
      imageUrl: p.imageUrl ?? "", projectUrl: p.projectUrl ?? "", githubUrl: p.githubUrl ?? "",
      technologies: p.technologies.join(", "),
      startDate: toDateInput(p.startDate), endDate: toDateInput(p.endDate),
      published: p.published,
    });
    onOpen();
  };

  const submit = () => {
    const payload = {
      title: form.title,
      description: form.description,
      imageUrl: form.imageUrl || null,
      projectUrl: form.projectUrl || null,
      githubUrl: form.githubUrl || null,
      technologies: form.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      startDate: form.startDate ? new Date(form.startDate) : new Date(),
      endDate: form.endDate ? new Date(form.endDate) : null,
      published: form.published,
    };
    if (form.id) updateMutation.mutate({ id: form.id, data: payload });
    else createMutation.mutate(payload);
  };

  return (
    <Box w="full" p={{ base: 4, md: 8 }} color="white">
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Projects</Heading>
        <HStack>
          <Button variant="outline" onClick={() => syncMutation.mutate()} isLoading={syncMutation.isPending}>Sync GitHub</Button>
          <Button colorScheme="blue" onClick={openNew}>New Project</Button>
        </HStack>
      </Flex>

      {isLoading ? (
        <Spinner />
      ) : (
        <Table variant="simple" size="sm">
          <Thead>
            <Tr><Th color="gray.400">Title</Th><Th color="gray.400">Published</Th><Th color="gray.400">Actions</Th></Tr>
          </Thead>
          <Tbody>
            {projects?.map((p) => (
              <Tr key={p.id}>
                <Td>{p.title}</Td>
                <Td>
                  <Switch isChecked={p.published} onChange={(e) => publishMutation.mutate({ id: p.id, published: e.target.checked })} />
                </Td>
                <Td>
                  <HStack>
                    <Button size="xs" onClick={() => openEdit(p)}>Edit</Button>
                    <Button size="xs" colorScheme="red" onClick={() => deleteMutation.mutate({ id: p.id })}>Delete</Button>
                  </HStack>
                </Td>
              </Tr>
            ))}
            {projects?.length === 0 && (
              <Tr><Td colSpan={3}>No projects yet.</Td></Tr>
            )}
          </Tbody>
        </Table>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent bg="gray.800" color="white">
          <ModalHeader>{form.id ? "Edit Project" : "New Project"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={3}>
              <FormControl isRequired><FormLabel>Title</FormLabel><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></FormControl>
              <FormControl isRequired><FormLabel>Description</FormLabel><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormControl>
              <FormControl>
                <FormLabel>Image URL</FormLabel>
                <Stack spacing={2}>
                  <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
                  <Input type="file" accept="image/*" p={1} isDisabled={isUploading} onChange={(e) => { const file = e.target.files?.[0]; if (file) void startUpload([file]); }} />
                  {isUploading && <Spinner size="sm" />}
                  {form.imageUrl && <Box as="img" src={form.imageUrl} alt="preview" maxH="120px" borderRadius="md" />}
                </Stack>
              </FormControl>
              <FormControl><FormLabel>Project URL</FormLabel><Input value={form.projectUrl} onChange={(e) => setForm({ ...form, projectUrl: e.target.value })} /></FormControl>
              <FormControl><FormLabel>GitHub URL</FormLabel><Input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} /></FormControl>
              <FormControl><FormLabel>Technologies (comma separated)</FormLabel><Input value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} /></FormControl>
              <HStack>
                <FormControl isRequired><FormLabel>Start date</FormLabel><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></FormControl>
                <FormControl><FormLabel>End date</FormLabel><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></FormControl>
              </HStack>
              <Checkbox isChecked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })}>Published</Checkbox>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Cancel</Button>
            <Button colorScheme="blue" onClick={submit} isLoading={createMutation.isPending || updateMutation.isPending}>Save</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
