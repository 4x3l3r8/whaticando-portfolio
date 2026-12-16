"use client";

import {
  Box, Button, Checkbox, Flex, FormControl, FormLabel, Heading, HStack, Input, Modal, ModalBody,
  ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, Stack, Switch,
  Table, Tbody, Td, Textarea, Th, Thead, Tr, useDisclosure, useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { api } from "@/trpc/react";

type FormState = {
  id?: string;
  title: string;
  slug: string;
  content: string;
  published: boolean;
};

const emptyForm: FormState = {
  title: "", slug: "", content: "", published: false,
};

export default function BlogManager() {
  const toast = useToast();
  const utils = api.useUtils();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data: posts, isLoading } = api.blogPost.getAll.useQuery();

  const invalidate = async () => {
    await utils.blogPost.getAll.invalidate();
  };

  const createMutation = api.blogPost.create.useMutation({
    onSuccess: async () => { await invalidate(); onClose(); toast({ title: "Post created", status: "success" }); },
    onError: (e) => toast({ title: "Error", description: e.message, status: "error" }),
  });
  const updateMutation = api.blogPost.update.useMutation({
    onSuccess: async () => { await invalidate(); onClose(); toast({ title: "Post updated", status: "success" }); },
    onError: (e) => toast({ title: "Error", description: e.message, status: "error" }),
  });
  const deleteMutation = api.blogPost.delete.useMutation({
    onSuccess: async () => { await invalidate(); toast({ title: "Post deleted", status: "info" }); },
  });
  const publishMutation = api.blogPost.setPublished.useMutation({
    onSuccess: async () => { await invalidate(); },
  });

  const openNew = () => { setForm(emptyForm); onOpen(); };
  const openEdit = (p: NonNullable<typeof posts>[number]) => {
    setForm({
      id: p.id, title: p.title, slug: p.slug, content: p.content, published: p.published,
    });
    onOpen();
  };

  const submit = () => {
    const payload = {
      title: form.title,
      slug: form.slug,
      content: form.content,
      published: form.published,
    };
    if (form.id) updateMutation.mutate({ id: form.id, data: payload });
    else createMutation.mutate(payload);
  };

  return (
    <Box w="full" p={{ base: 4, md: 8 }} color="white">
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Blog</Heading>
        <Button colorScheme="blue" onClick={openNew}>New Post</Button>
      </Flex>

      {isLoading ? (
        <Spinner />
      ) : (
        <Table variant="simple" size="sm">
          <Thead>
            <Tr><Th color="gray.400">Title</Th><Th color="gray.400">Published</Th><Th color="gray.400">Actions</Th></Tr>
          </Thead>
          <Tbody>
            {posts?.map((p) => (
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
            {posts?.length === 0 && (
              <Tr><Td colSpan={3}>No posts yet.</Td></Tr>
            )}
          </Tbody>
        </Table>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent bg="gray.800" color="white">
          <ModalHeader>{form.id ? "Edit Post" : "New Post"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={3}>
              <FormControl isRequired><FormLabel>Title</FormLabel><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></FormControl>
              <FormControl isRequired><FormLabel>Slug (url path)</FormLabel><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></FormControl>
              <FormControl isRequired><FormLabel>Content (Markdown)</FormLabel><Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} minH="240px" fontFamily="mono" /></FormControl>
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
