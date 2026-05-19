import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Link as ChakraLink,
  Stack,
  useBreakpointValue,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  DrawerBody,
  useDisclosure,
} from '@chakra-ui/react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/campaigns', label: 'Campaigns' },
  { to: '/contacts', label: 'Contacts' },
  { to: '/templates', label: 'Templates' },
  { to: '/settings/email-accounts', label: 'Email accounts' },
];

export function AdminLayout(): JSX.Element {
  const { logout } = useAuth();
  const location = useLocation();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const { isOpen, onOpen, onClose } = useDisclosure();

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <Stack spacing={2}>
      {navItems.map((item) => (
        <ChakraLink
          key={item.to}
          as={RouterLink}
          to={item.to}
          px={3}
          py={2}
          rounded="md"
          fontWeight={location.pathname === item.to ? 'bold' : 'medium'}
          bg={location.pathname === item.to ? 'purple.700' : 'transparent'}
          onClick={onNavigate}
          _hover={{ bg: 'purple.800' }}
        >
          {item.label}
        </ChakraLink>
      ))}
    </Stack>
  );

  return (
    <Flex minH="100vh" bg="gray.900" color="gray.100">
      {!isMobile && (
        <Box w="260px" bg="gray.950" borderRightWidth="1px" borderColor="gray.800" p={6}>
          <Heading size="md" mb={8} color="white">
            CampaignOS
          </Heading>
          <NavLinks />
          <Button mt={8} variant="outline" colorScheme="purple" w="full" onClick={() => logout()}>
            Logout
          </Button>
        </Box>
      )}

      {isMobile && (
        <>
          <Button position="fixed" top={4} left={4} zIndex={2} size="sm" onClick={onOpen}>
            Menu
          </Button>
          <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
            <DrawerOverlay />
            <DrawerContent bg="gray.950" color="gray.100">
              <DrawerCloseButton />
              <DrawerBody mt={12}>
                <NavLinks onNavigate={onClose} />
                <Button mt={8} variant="outline" colorScheme="purple" w="full" onClick={() => logout()}>
                  Logout
                </Button>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </>
      )}

      <Box flex="1" py={{ base: 14, md: 8 }} px={{ base: 4, md: 10 }}>
        <Container maxW="container.xl">
          <Outlet />
        </Container>
      </Box>
    </Flex>
  );
}
