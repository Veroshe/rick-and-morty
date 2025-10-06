import React from 'react';
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendar,
  IconMapPin,
  IconUser,
} from '@tabler/icons-react';
import { useNavigate, useParams } from '@tanstack/react-router';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Center,
  Container,
  Divider,
  Grid,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useCharacter } from '../../data/characters';

export function CharacterDetails() {
  const { characterId } = useParams({ from: '/characters/$characterId' });
  const navigate = useNavigate();
  const { data: character, isLoading, error, isError } = useCharacter(Number(characterId));

  const handleBack = () => {
    navigate({ to: '/' });
  };

  if (isLoading) {
    return (
      <Container size="md" py="xl">
        <Center>
          <Stack align="center">
            <Loader size="lg" />
            <Text>Loading character details...</Text>
          </Stack>
        </Center>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container size="md" py="xl">
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error" color="red" variant="light">
          {error?.message || 'Could not load character'}
        </Alert>
      </Container>
    );
  }

  if (!character) {
    return (
      <Container size="md" py="xl">
        <Alert
          icon={<IconAlertCircle size="1rem" />}
          title="Character not found"
          color="yellow"
          variant="light"
        >
          The character you're looking for doesn't exist.
        </Alert>
      </Container>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Alive':
        return 'green';
      case 'Dead':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getGenderIcon = (gender: string) => {
    switch (gender) {
      case 'Male':
        return '♂';
      case 'Female':
        return '♀';
      case 'Genderless':
        return '⚧';
      default:
        return '?';
    }
  };

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Group>
          <Button
            leftSection={<IconArrowLeft size={16} />}
            variant="light"
            onClick={handleBack}
            size="sm"
          >
            Back to Characters
          </Button>
        </Group>

        <Paper withBorder p="xl" radius="md">
          <Grid>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Stack align="center" gap="md">
                <Avatar src={character.image} alt={character.name} size={200} radius="md" />
                <Badge color={getStatusColor(character.status)} variant="light" size="lg">
                  {character.status}
                </Badge>
              </Stack>
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 8 }}>
              <Stack gap="md">
                <Title order={1}>{character.name}</Title>

                <Group gap="xs">
                  <Text size="sm" c="dimmed">
                    {getGenderIcon(character.gender)} {character.gender}
                  </Text>
                  <Text size="sm" c="dimmed">
                    •
                  </Text>
                  <Text size="sm" c="dimmed">
                    {character.species}
                  </Text>
                  {character.type && (
                    <>
                      <Text size="sm" c="dimmed">
                        •
                      </Text>
                      <Text size="sm" c="dimmed">
                        {character.type}
                      </Text>
                    </>
                  )}
                </Group>

                <Divider />

                <Stack gap="sm">
                  <Card withBorder p="sm">
                    <Group gap="xs" mb="xs">
                      <IconMapPin size={16} />
                      <Text fw={500} size="sm">
                        Origin
                      </Text>
                    </Group>
                    <Text size="sm" c="dimmed">
                      {character.origin.name}
                    </Text>
                  </Card>

                  <Card withBorder p="sm">
                    <Group gap="xs" mb="xs">
                      <IconMapPin size={16} />
                      <Text fw={500} size="sm">
                        Last Known Location
                      </Text>
                    </Group>
                    <Text size="sm" c="dimmed">
                      {character.location.name}
                    </Text>
                  </Card>

                  <Card withBorder p="sm">
                    <Group gap="xs" mb="xs">
                      <IconCalendar size={16} />
                      <Text fw={500} size="sm">
                        Created
                      </Text>
                    </Group>
                    <Text size="sm" c="dimmed">
                      {new Date(character.created).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </Text>
                  </Card>
                </Stack>
              </Stack>
            </Grid.Col>
          </Grid>
        </Paper>

        <Paper withBorder p="xl" radius="md">
          <Title order={3} mb="md">
            Episodes
          </Title>
          <Text size="sm" c="dimmed" mb="md">
            This character appears in {character.episode.length} episode
            {character.episode.length !== 1 ? 's' : ''}
          </Text>
          <Group gap="xs">
            {character.episode.slice(0, 10).map((episodeUrl, index) => {
              const episodeNumber = episodeUrl.split('/').pop();
              return (
                <Badge key={index} variant="light" size="sm">
                  Episode {episodeNumber}
                </Badge>
              );
            })}
            {character.episode.length > 10 && (
              <Badge variant="light" size="sm" color="gray">
                +{character.episode.length - 10} more
              </Badge>
            )}
          </Group>
        </Paper>
      </Stack>
    </Container>
  );
}
