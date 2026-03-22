-- Add more hotels around Coimbatore
-- This script adds 30+ additional hotels and venues

INSERT INTO venues (name, location, city, address, latitude, longitude, capacity, base_price, image_url, venue_type, rating, amenities, description) VALUES
-- Premium Hotels
('Taj Gateway Hotel', 'Race Course', 'Coimbatore', 'Race Course Road, Coimbatore 641018', 11.0132, 76.9569, 300, 250000, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.6, 'AC,Parking,WiFi,Catering,AV Equipment,Stage', 'Luxurious 5-star hotel with elegant banquet facilities and world-class amenities'),

('Hotel Heritage Inn', 'Avinashi Road', 'Coimbatore', 'Avinashi Road, Coimbatore 641037', 11.0271, 76.9635, 200, 120000, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 4.3, 'AC,Parking,WiFi,Catering,Dance Floor', 'Modern hotel with spacious banquet halls perfect for weddings and conferences'),

('The Residency', 'RS Puram', 'Coimbatore', 'DB Road, RS Puram, Coimbatore 641002', 11.0041, 76.9515, 250, 180000, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'Hotel', 4.5, 'AC,Parking,WiFi,Catering,Pool,Gym', 'Premium hotel with excellent event facilities and professional service'),

('Fortune Park Hotel', 'Sathy Road', 'Coimbatore', 'Sathy Road, Coimbatore 641035', 11.0445, 76.9542, 180, 150000, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'Hotel', 4.4, 'AC,Parking,WiFi,Catering,Stage,AV Equipment', 'Well-appointed hotel with modern conference and banquet facilities'),

('Hotel City Tower', 'Sivananda Colony', 'Coimbatore', 'Sivananda Colony, Coimbatore 641012', 10.9987, 76.9621, 150, 90000, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Hotel', 4.2, 'AC,Parking,WiFi,Catering', 'Comfortable hotel with versatile event spaces in the heart of the city'),

-- Mid-Range Hotels
('Hotel Blue Star', 'Gandhipuram', 'Coimbatore', 'Cross Cut Road, Gandhipuram, Coimbatore 641012', 11.0186, 76.9677, 120, 75000, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering', 'Centrally located hotel with well-equipped banquet halls'),

('Hotel Kannappa', 'Trichy Road', 'Coimbatore', 'Trichy Road, Coimbatore 641005', 11.0034, 77.0012, 100, 65000, 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800', 'Hotel', 3.9, 'AC,Parking,WiFi,Catering,Stage', 'Popular venue for weddings and corporate events'),

('Hotel Surya International', 'Oppanakara Street', 'Coimbatore', 'Oppanakara Street, Coimbatore 641001', 10.9975, 76.9631, 130, 80000, 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800', 'Hotel', 4.1, 'AC,Parking,WiFi,Catering', 'Traditional hotel with elegant banquet facilities'),

('Hotel Aloft', 'Fun Republic Mall Area', 'Coimbatore', 'Avinashi Road, Coimbatore 641014', 11.0156, 76.9845, 160, 140000, 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?w=800', 'Hotel', 4.3, 'AC,Parking,WiFi,Catering,Pool,DJ', 'Contemporary hotel with trendy event spaces'),

('Hotel Gokulam Park', 'Varadharajapuram', 'Coimbatore', 'Varadharajapuram, Coimbatore 641015', 11.0267, 76.9723, 140, 95000, 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?w=800', 'Hotel', 4.2, 'AC,Parking,WiFi,Catering,Garden', 'Comfortable hotel with indoor and outdoor event options'),

-- Budget Hotels
('Hotel Sree Annapoorna', 'Sathy Road', 'Coimbatore', 'Sathy Road, Coimbatore 641011', 11.0389, 76.9567, 80, 45000, 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800', 'Hotel', 3.8, 'AC,Parking,WiFi,Catering', 'Value-for-money option with decent banquet facilities'),

('Hotel KPR International', 'Mettupalayam Road', 'Coimbatore', 'Mettupalayam Road, Coimbatore 641043', 11.0632, 76.9456, 90, 55000, 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?w=800', 'Hotel', 3.7, 'AC,Parking,WiFi,Catering', 'Affordable hotel with basic event amenities'),

('Hotel Yuvraj', 'Nehru Street', 'Coimbatore', 'Nehru Street, Coimbatore 641001', 10.9945, 76.9589, 70, 40000, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'Hotel', 3.6, 'AC,Parking,WiFi,Catering', 'Budget-friendly venue for small gatherings'),

('Hotel Shree Devi', 'Sai Baba Colony', 'Coimbatore', 'Sai Baba Colony, Coimbatore 641011', 11.0423, 76.9612, 85, 50000, 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800', 'Hotel', 3.9, 'AC,Parking,WiFi,Catering', 'Clean and simple hotel with functional event space'),

('Hotel Royal Park', 'Sitra', 'Coimbatore', 'Sitra, Coimbatore 641062', 10.9756, 76.9812, 95, 58000, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 3.8, 'AC,Parking,WiFi,Catering,Garden', 'Peaceful location with garden banquet area'),

-- Boutique Hotels
('Hotel Abirami Residency', 'Ramnagar', 'Coimbatore', 'Ramnagar, Coimbatore 641009', 10.9867, 76.9734, 110, 70000, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering,Stage', 'Boutique hotel with personalized event services'),

('The Monarch Hotel', 'Saibaba Colony', 'Coimbatore', 'Saibaba Colony, Coimbatore 641011', 11.0345, 76.9598, 125, 85000, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'Hotel', 4.1, 'AC,Parking,WiFi,Catering,Terrace', 'Stylish hotel with rooftop event venue'),

('Hotel Le Pearl', 'Peelamedu', 'Coimbatore', 'Peelamedu, Coimbatore 641004', 11.0287, 77.0234, 105, 68000, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering', 'Contemporary design with flexible event layouts'),

('Hotel V Square', 'RS Puram', 'Coimbatore', 'RS Puram, Coimbatore 641002', 11.0023, 76.9534, 115, 75000, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 'Hotel', 4.1, 'AC,Parking,WiFi,Catering,Pool', 'Modern hotel with elegant banquet halls'),

('Hotel Atrium', 'Kalapatti', 'Coimbatore', 'Kalapatti Road, Coimbatore 641048', 10.9634, 77.0456, 100, 62000, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'Hotel', 3.9, 'AC,Parking,WiFi,Catering,Garden', 'Serene location with indoor-outdoor event options'),

-- Resort-Style Hotels
('Hotel Sinclairs', 'Nava India Road', 'Coimbatore', 'Nava India Road, Coimbatore 641014', 11.0234, 76.9912, 220, 165000, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 4.4, 'AC,Parking,WiFi,Catering,Pool,Spa,Garden', 'Resort-style hotel with extensive event facilities'),

('Hotel Lemon Tree', 'Puliakulam Road', 'Coimbatore', 'Puliakulam Road, Coimbatore 641045', 10.9823, 76.9234, 175, 135000, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'Hotel', 4.3, 'AC,Parking,WiFi,Catering,Pool,Garden,Stage', 'Fresh and vibrant hotel with creative event spaces'),

('Hotel Hill View', 'Mettupalayam Road', 'Coimbatore', 'Mettupalayam Road, Coimbatore 641043', 11.0756, 76.9389, 190, 145000, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.2, 'AC,Parking,WiFi,Catering,Garden,Mountain View', 'Scenic hotel with beautiful backdrop for events'),

-- Heritage & Traditional Hotels
('Hotel Plaza Regency', 'Bharathi Park Area', 'Coimbatore', 'Near Bharathi Park, Coimbatore 641001', 10.9956, 76.9645, 135, 88000, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering,Heritage Architecture', 'Heritage property with traditional charm'),

('Hotel Lakshmi Paradise', 'Ukkadam', 'Coimbatore', 'Ukkadam, Coimbatore 641001', 10.9890, 76.9556, 145, 92000, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 'Hotel', 4.1, 'AC,Parking,WiFi,Catering,Traditional Decor', 'Classic hotel with cultural ambiance'),

-- Business Hotels
('Hotel Kowshika International', 'Cross Cut Road', 'Coimbatore', 'Cross Cut Road, Coimbatore 641012', 11.0198, 76.9689, 165, 110000, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'Hotel', 4.2, 'AC,Parking,WiFi,Catering,AV Equipment,Business Center', 'Professional hotel ideal for corporate events'),

('Hotel Park Elanza', 'Avinashi Road', 'Coimbatore', 'Avinashi Road, Coimbatore 641037', 11.0289, 76.9678, 155, 105000, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 4.1, 'AC,Parking,WiFi,Catering,Conference Rooms', 'Business hotel with state-of-the-art meeting facilities'),

('Hotel Vijay Park Inn', 'Sivananda Colony', 'Coimbatore', 'Sivananda Colony, Coimbatore 641012', 10.9976, 76.9634, 140, 95000, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering,Projector', 'Convenient location for business gatherings'),

-- Additional Unique Venues
('Hotel NSR Paradise', 'Gandhipuram', 'Coimbatore', 'Big Bazaar Street, Gandhipuram, Coimbatore 641012', 11.0167, 76.9701, 110, 72000, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 3.9, 'AC,Parking,WiFi,Catering', 'Central location with easy accessibility'),

('Hotel CRK Inn', 'Saravanampatti', 'Coimbatore', 'Saravanampatti, Coimbatore 641035', 11.0789, 77.0012, 95, 60000, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Hotel', 3.8, 'AC,Parking,WiFi,Catering', 'Growing IT corridor location with modern amenities'),

('Hotel Rathna Residency', 'Pollachi Road', 'Coimbatore', 'Pollachi Road, Coimbatore 641024', 10.9545, 76.9234, 105, 65000, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 'Hotel', 3.9, 'AC,Parking,WiFi,Catering,Garden', 'Suburban location with peaceful ambiance'),

('Hotel Ganga Excellency', 'Vilankurichi Road', 'Coimbatore', 'Vilankurichi Road, Coimbatore 641035', 11.0523, 76.9789, 120, 78000, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering,Lawn', 'Spacious venue with indoor and outdoor options'),

('Hotel Silver Oak', 'Vadavalli', 'Coimbatore', 'Vadavalli, Coimbatore 641041', 11.0234, 76.8956, 115, 70000, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 3.9, 'AC,Parking,WiFi,Catering', 'Well-maintained property with good facilities'),

('Hotel Sree Saravana', 'Ondipudur', 'Coimbatore', 'Ondipudur, Coimbatore 641016', 10.9678, 77.0234, 90, 52000, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'Hotel', 3.7, 'AC,Parking,WiFi,Catering', 'Economical option with essential amenities'),

('Hotel Maharaja Regency', 'Karamadai Road', 'Coimbatore', 'Karamadai Road, Coimbatore 641049', 11.0923, 76.9123, 130, 82000, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.0, 'AC,Parking,WiFi,Catering,Garden,Stage', 'Royal-themed decor with grand banquet halls'),

('Hotel Esskay Residency', 'Ramanathapuram', 'Coimbatore', 'Ramanathapuram, Coimbatore 641045', 10.9834, 77.0456, 100, 63000, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 'Hotel', 3.8, 'AC,Parking,WiFi,Catering', 'Reliable venue for mid-size events');

SELECT 'Successfully added 35 more hotels around Coimbatore!' as status;