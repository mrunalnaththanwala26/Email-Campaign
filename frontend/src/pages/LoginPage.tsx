import {
  Box,
  Button,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Stack,
  Text,
  useToast,
} from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';

type Form = { email: string; password: string };

export function LoginPage(): JSX.Element {
  const { register, handleSubmit } = useForm<Form>();
  const toast = useToast();
  const navigate = useNavigate();
  const { setTokens } = useAuth();

  const onSubmit = async (values: Form) => {
    try {
      const { data } = await api.post<{ success: boolean; data: { accessToken: string; refreshToken: string } }>(
        '/auth/login',
        values,
      );
      setTokens(data.data.accessToken, data.data.refreshToken);
      toast({ title: 'Welcome back', status: 'success' });
      navigate('/');
    } catch {
      toast({ title: 'Login failed', description: 'Check credentials', status: 'error' });
    }
  };

  return (
    <Box maxW="md" mx="auto" mt={{ base: 16, md: 24 }}>
      <Heading mb={8} color="white">
        Sign in
      </Heading>
      <Card bg="gray.800" borderWidth="1px" borderColor="gray.700">
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Email</FormLabel>
                <Input type="email" {...register('email')} bg="gray.900" />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Password</FormLabel>
                <Input type="password" {...register('password')} bg="gray.900" />
              </FormControl>
              <Button type="submit" colorScheme="purple">
                Continue
              </Button>
              <Text fontSize="sm">
                Need an account?{' '}
                <RouterLink to="/register">
                  <Text as="span" color="purple.300">
                    Register
                  </Text>
                </RouterLink>
              </Text>
              <RouterLink to="/forgot-password">
                <Text fontSize="sm" color="purple.300">
                  Forgot password?
                </Text>
              </RouterLink>
            </Stack>
          </form>
        </CardBody>
      </Card>
    </Box>
  );
}
